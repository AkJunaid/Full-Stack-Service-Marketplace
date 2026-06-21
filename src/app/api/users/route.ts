import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthFromRequest } from "@/lib/auth";
import { successResponse, unauthorizedResponse, errorResponse } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    const auth = getAuthFromRequest(request);
    if (!auth || auth.role !== "ADMIN") return unauthorizedResponse();

    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return successResponse({ users });
  } catch (error) {
    console.error("Users fetch error:", error);
    return errorResponse("Failed to fetch users", 500);
  }
}
