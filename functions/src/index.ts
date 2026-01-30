import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { GoogleGenerativeAI } from "@google/generative-ai";

admin.initializeApp();
const db = admin.firestore();

// --- Configuration ---
const MODEL_CURATOR = "gemini-3-flash-preview";
const MODEL_VISION = "gemini-2.5-flash-image";
const API_KEY = process.env.GOOGLE_GEN_AI_KEY || "YOUR_API_KEY_HERE";

const genAI = new GoogleGenerativeAI(API_KEY);

interface CuratorResponse {
    isPrivate: boolean; // True if private property/indoor
    visionPrompt: string | null;
    issues: string[]; // List of identified issues (e.g. "garbage", "potholes")
}

export const onImageUpload = functions.runWith({
    timeoutSeconds: 300,
    memory: "2GB",
    secrets: ["GOOGLE_GEN_AI_KEY"], // Expecting this secret in Firebase
}).storage.bucket("civic-mirror-v1.firebasestorage.app").object().onFinalize(async (object) => {
    const filePath = object.name;
    const contentType = object.contentType;
    const fileName = filePath?.split("/").pop();

    // 1. Validation
    if (!filePath || !contentType || !contentType.startsWith("image/")) {
        console.log("Ignored: Not an image.");
        return null;
    }
    if (filePath.includes("processed/") || filePath.includes("repaired/")) {
        console.log("Ignored: Already processed.");
        return null;
    }

    console.log(`Processing New Upload: ${filePath}`);

    // 2. Prepare Firestore Document
    const docId = fileName?.split(".")[0] || "unknown";
    const docRef = db.collection("uploads").doc(docId);
    const bucket = admin.storage().bucket(object.bucket);

    // Make original public for gallery display
    const originalFile = bucket.file(filePath);
    await originalFile.makePublic();
    const originalUrl = `https://storage.googleapis.com/${object.bucket}/${filePath}`;

    await docRef.set({
        status: "processing",
        originalPath: filePath,
        originalUrl: originalUrl,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });

    try {
        // 3. Download Image
        const [fileBuffer] = await bucket.file(filePath).download();

        // 4. The Curator (Analysis)
        console.log("Phase 1: The Curator is analyzing...");
        const curatorResult = await runTheCurator(fileBuffer, contentType);

        if (curatorResult.isPrivate) {
            console.log("Aborted: Private Property detected.");
            await docRef.update({
                status: "rejected",
                rejectionReason: "Private property or indoor space detected."
            });
            return null;
        }

        // 5. Vision AI (Generation/Editing)
        console.log("Phase 2: Vision AI is imagining...");
        await docRef.update({
            status: "imagining",
            curatorNotes: curatorResult.issues,
            visionPrompt: curatorResult.visionPrompt
        });

        const visionBuffer = await runVisionAI(fileBuffer, contentType, curatorResult.visionPrompt!);

        // 6. Save Result
        const newFileName = `processed/${docId}_vision.jpg`;
        const newFile = bucket.file(newFileName);
        await newFile.save(visionBuffer, {
            metadata: { contentType: "image/jpeg" },
        });

        // Make public (optional, or use signed URLs in frontend)
        await newFile.makePublic();
        const publicUrl = newFile.publicUrl();

        // 7. Finalize
        await docRef.update({
            status: "completed",
            resultUrl: publicUrl,
            completedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        console.log("Success: Vision generated.");

    } catch (error: any) {
        console.error("Error in processing:", error);
        await docRef.update({
            status: "failed",
            error: error.message
        });
    }

    return null;
});

// --- Helper Functions ---

async function runTheCurator(imageBuffer: Buffer, mimeType: string): Promise<CuratorResponse> {
    const model = genAI.getGenerativeModel({ model: MODEL_CURATOR });

    const prompt = `
    You are an Urban Civic Planner. Your goal is to identify outdoor public spaces that need a "clean and green" reimagining.

    1. ANALYZE: Is this an OUTDOOR public street/space? (Ignore people/faces, focus on the environment).
       - If it is a private interior, bedroom, or clearly a private home view, return isPrivate: true.
    2. IDENTIFY: What are the top 3-5 issues? Look for:
       - Encroachments/Hoardings (shops extending, blocked paths).
       - Broken Infrastructure (potholes, broken footpaths).
       - Sanitation (Garbage piles, debris, construction waste).
       - Traffic/Parking (Disorganized vehicles, fading lane markings).
       - Aesthetics (Tangled overhead wires, lack of greenery/shade).
    3. PROMPT: Create a precise prompt for an AI Artist to fix ONLY these issues.
       - Focus: "Organize chaos, fix broken things, clean dirt, add nature."

    Return pure JSON: 
    { "isPrivate": boolean, "issues": ["string", "string"], "visionPrompt": "string" }
  `;

    const imagePart = {
        inlineData: {
            data: imageBuffer.toString("base64"),
            mimeType: mimeType
        }
    };

    const result = await model.generateContent([prompt, imagePart]);
    const responseText = result.response.text();

    const cleanJson = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleanJson) as CuratorResponse;
}

async function runVisionAI(originalImage: Buffer, mimeType: string, visionPrompt: string): Promise<Buffer> {
    const model = genAI.getGenerativeModel({ model: MODEL_VISION });

    const fullPrompt = `
    Task: Realistic Civic Organization - "Structure Preserved, Chaos Managed".
    Instruction: ${visionPrompt}
    
    Guidelines:
    1. GEOMETRY LOCK: You MUST preserve the exact road width, curb positions, and building footprints. Do NOT widen roads.
    2. FOOTPATHS: Clear the walkway of hoardings/encroachments, but KEEP the footpath structure. If missing, pave it within existing bounds.
    3. SANITATION: Remove ALL garbage piles, litter, scattered debris, and mounds of dirt/sand from the street edges.
    4. PEDESTRIANS: Do NOT remove people. RELOCATE pedestrians walking on the road to the newly cleared footpath.
    5. TRAFFIC: Do NOT empty the street. Keep the volume of vehicles but align them into neat, parallel parking rows.
    6. GREENERY: Add "Tactical Urbanism" features - planters and small trees in dead zones (not a forest).
    7. IDENTITY: This must look like the EXACT same place, just after a deep clean and strict enforcement drive. 

    Constraint: Identical camera angle. Identical buildings. Identical road width.
    Style: Photorealistic, high-resolution, busy but organized Indian street.
    Negative Prompt: Empty street, wide boulevard, fantasy architecture, disappearing vehicles, cartoon, blur.
  `;

    const imagePart = {
        inlineData: {
            data: originalImage.toString("base64"),
            mimeType: mimeType
        }
    };

    const result = await model.generateContent([fullPrompt, imagePart]);
    const candidate = result.response.candidates?.[0];

    if (candidate && candidate.content && candidate.content.parts) {
        for (const part of candidate.content.parts) {
            if (part.inlineData && part.inlineData.data) {
                return Buffer.from(part.inlineData.data, "base64");
            }
        }
    }

    throw new Error("Vision AI did not return an image. Check model status or prompt safety.");
}
