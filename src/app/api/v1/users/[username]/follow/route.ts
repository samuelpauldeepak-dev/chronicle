import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { followUserService, unfollowUserService } from "@/services/follow"

import { prisma } from "@/lib/prisma"

export async function POST(req: NextRequest, { params }: { params: Promise<{ username: string }> }) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  
  let followerUsername = session.user.username;
  if (!followerUsername) {
    const dbUser = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!dbUser?.username) return NextResponse.json({ error: "You must set a username in your profile settings before following." }, { status: 400 });
    followerUsername = dbUser.username;
  }

  const { username } = await params;

  try {
    const res = await followUserService(followerUsername, username, {
      actorType: "USER",
      actorId: session.user.id,
      source: "REST_API"
    })
    return NextResponse.json(res)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ username: string }> }) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  
  let followerUsername = session.user.username;
  if (!followerUsername) {
    const dbUser = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!dbUser?.username) return NextResponse.json({ error: "You must set a username in your profile settings." }, { status: 400 });
    followerUsername = dbUser.username;
  }
  
  const { username } = await params;

  try {
    const res = await unfollowUserService(followerUsername, username, {
      actorType: "USER",
      actorId: session.user.id,
      source: "REST_API"
    })
    return NextResponse.json(res)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}
