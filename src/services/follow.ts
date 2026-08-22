import { prisma } from "@/lib/prisma"
import { OperationContext, recordActivity, generateCorrelationId } from "@/services/article"

export async function followUserService(followerUsername: string, targetUsername: string, ctx?: OperationContext) {
  // Can't follow yourself
  if (followerUsername === targetUsername) {
    throw new Error("You cannot follow yourself")
  }

  return await prisma.$transaction(async (tx) => {
    const follower = await tx.user.findUnique({ where: { username: followerUsername } })
    const target = await tx.user.findUnique({ where: { username: targetUsername } })

    if (!follower) throw new Error("Follower not found")
    if (!target) throw new Error("Target user not found")

    // Check if already following
    const existing = await tx.follows.findUnique({
      where: {
        followerId_followingId: {
          followerId: follower.id,
          followingId: target.id
        }
      }
    })

    if (existing) {
      return { success: true, message: "Already following", followed: true }
    }

    const follow = await tx.follows.create({
      data: {
        followerId: follower.id,
        followingId: target.id
      }
    })

    // Emit Webhook Event
    await tx.outboxEvent.create({
      data: {
        eventType: "user.followed",
        payload: JSON.stringify({
          follower: { id: follower.id, username: follower.username },
          target: { id: target.id, username: target.username }
        }),
        version: "1.0"
      }
    })

    if (ctx) {
      await recordActivity(ctx, "follow.create", "SUCCESS", { targetId: target.id }, "User", target.id)
    }

    return { success: true, followed: true }
  })
}

export async function unfollowUserService(followerUsername: string, targetUsername: string, ctx?: OperationContext) {
  return await prisma.$transaction(async (tx) => {
    const follower = await tx.user.findUnique({ where: { username: followerUsername } })
    const target = await tx.user.findUnique({ where: { username: targetUsername } })

    if (!follower) throw new Error("Follower not found")
    if (!target) throw new Error("Target user not found")

    // Check if following
    const existing = await tx.follows.findUnique({
      where: {
        followerId_followingId: {
          followerId: follower.id,
          followingId: target.id
        }
      }
    })

    if (!existing) {
      return { success: true, message: "Not following", followed: false }
    }

    await tx.follows.delete({
      where: {
        followerId_followingId: {
          followerId: follower.id,
          followingId: target.id
        }
      }
    })

    // Emit Webhook Event
    await tx.outboxEvent.create({
      data: {
        eventType: "user.unfollowed",
        payload: JSON.stringify({
          follower: { id: follower.id, username: follower.username },
          target: { id: target.id, username: target.username }
        }),
        version: "1.0"
      }
    })

    if (ctx) {
      await recordActivity(ctx, "follow.delete", "SUCCESS", { targetId: target.id }, "User", target.id)
    }

    return { success: true, followed: false }
  })
}

export async function getFollowStatusService(followerUsername: string, targetUsername: string) {
  const follower = await prisma.user.findUnique({ where: { username: followerUsername } })
  const target = await prisma.user.findUnique({ where: { username: targetUsername } })

  if (!follower || !target) return false

  const follow = await prisma.follows.findUnique({
    where: {
      followerId_followingId: {
        followerId: follower.id,
        followingId: target.id
      }
    }
  })

  return !!follow
}
