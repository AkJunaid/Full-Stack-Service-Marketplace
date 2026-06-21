import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthFromRequest } from "@/lib/auth";
import { successResponse, unauthorizedResponse, errorResponse } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    const auth = getAuthFromRequest(request);
    if (!auth) return unauthorizedResponse();

    const user = await prisma.user.findUnique({
      where: { id: auth.userId },
      select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true },
    });

    if (!user) return unauthorizedResponse();

    return successResponse({ user });
  } catch (error) {
    console.error("Auth me error:", error);
    return errorResponse("Failed to fetch user", 500);
  }
}
