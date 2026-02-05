import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import connectDB from "@/lib/db";
import Group from "@/models/Group";
import mongoose from "mongoose";

// Validation schema
const createGroupSchema = z.object({
  name: z.string().min(1, "Group name is required"),
  description: z.string().optional(),
  image: z.string().url("Invalid image URL").optional().or(z.literal("")),
  currency: z.string().default("USD"),
  // Temporary: userId passed in body until auth is ready
  userId: z.string().min(1, "User ID is required"),
});

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const body = await req.json();
    const result = createGroupSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.errors },
        { status: 400 }
      );
    }

    const { name, description, image, currency, userId } = result.data;

    // Validate userId format
    if (!mongoose.Types.ObjectId.isValid(userId)) {
       return NextResponse.json(
        { error: "Invalid User ID format" },
        { status: 400 }
      );
    }

    // Create the group
    const newGroup = await Group.create({
      name,
      description,
      image,
      currency,
      createdBy: userId,
      members: [{
        userId: userId,
        role: 'admin',
        joinedAt: new Date(),
        isSimplified: false
      }],
      // generate a simple invite code
      inviteCode: Math.random().toString(36).substring(2, 8).toUpperCase()
    });

    return NextResponse.json(newGroup, { status: 201 });

  } catch (error: any) {
    console.error("Error creating group:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
