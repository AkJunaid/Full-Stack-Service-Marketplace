import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthFromRequest } from "@/lib/auth";
import { successResponse, errorResponse, unauthorizedResponse } from "@/lib/api-response";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      include: { _count: { select: { services: { where: { isActive: true } } } } },
      orderBy: { name: "asc" },
    });
    return successResponse({ categories });
  } catch (error) {
    console.error("Categories fetch error:", error);
    return errorResponse("Failed to fetch categories", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = getAuthFromRequest(request);
    if (!auth || auth.role !== "ADMIN") return unauthorizedResponse();

    const { name, description, imageUrl } = await request.json();
    if (!name) return errorResponse("Name is required");

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

    const category = await prisma.category.create({
      data: { name, slug, description, imageUrl },
    });

    return successResponse({ category }, 201);
  } catch (error) {
    console.error("Category create error:", error);
    return errorResponse("Failed to create category", 500);
  }
}
