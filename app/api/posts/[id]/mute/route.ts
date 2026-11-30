import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/auth";
import { validateOrigin, csrfError } from "@/lib/auth/csrf";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(
  request: NextRequest,
  context: RouteContext
) {
  try {
    if (!validateOrigin(request)) {
      return csrfError();
    }

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id: postId } = await context.params;

    const post = await prisma.post.findFirst({
      where: {
        id: postId,
        status: "VISIBLE",
      },
      select: {
        authorId: true,
      },
    });

    if (!post) {
      return NextResponse.json(
        { message: "Post not found" },
        { status: 404 }
      );
    }

    if (post.authorId === user.id) {
      return NextResponse.json(
        { message: "You cannot mute yourself" },
        { status: 400 }
      );
    }

    await prisma.mute.upsert({
      where: {
        userId_mutedUserId: {
          userId: user.id,
          mutedUserId: post.authorId,
        },
      },
      create: {
        userId: user.id,
        mutedUserId: post.authorId,
      },
      update: {},
    });

    return NextResponse.json({
      message: "User muted successfully",
      muted: true,
    });
  } catch (error) {
    console.error("MUTE_POST_AUTHOR_ERROR:", error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
