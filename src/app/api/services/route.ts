import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthFromRequest } from "@/lib/auth";
import { successResponse, errorResponse, unauthorizedResponse } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const categoryId = searchParams.get("categoryId") || "";
    const vendorId = searchParams.get("vendorId") || "";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = { isActive: true };

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (categoryId) where.categoryId = categoryId;
    if (vendorId) where.vendorId = vendorId;

    const [services, total] = await Promise.all([
      prisma.service.findMany({
        where,
        include: {
          vendor: { select: { id: true, name: true } },
          category: { select: { id: true, name: true, slug: true } },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.service.count({ where }),
    ]);

    return successResponse({
      services,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Services fetch error:", error);
    return errorResponse("Failed to fetch services", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = getAuthFromRequest(request);
    if (!auth || auth.role !== "VENDOR") return unauthorizedResponse();

    const { name, description, price, duration, categoryId, imageUrl } = await request.json();

    if (!name || !price || !categoryId) {
      return errorResponse("Name, price, and category are required");
    }

    const service = await prisma.service.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        duration: duration ? parseInt(duration) : null,
        imageUrl,
        categoryId,
        vendorId: auth.userId,
      },
    });

    return successResponse({ service }, 201);
  } catch (error) {
    console.error("Service create error:", error);
    return errorResponse("Failed to create service", 500);
  }
}
