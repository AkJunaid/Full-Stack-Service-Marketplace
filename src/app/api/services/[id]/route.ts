import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthFromRequest } from "@/lib/auth";
import { successResponse, errorResponse, unauthorizedResponse, notFoundResponse } from "@/lib/api-response";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const service = await prisma.service.findUnique({
      where: { id },
      include: {
        vendor: { select: { id: true, name: true, email: true, phone: true } },
        category: { select: { id: true, name: true, slug: true } },
      },
    });

    if (!service) return notFoundResponse("Service");
    return successResponse({ service });
  } catch (error) {
    console.error("Service fetch error:", error);
    return errorResponse("Failed to fetch service", 500);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const auth = getAuthFromRequest(request);
    if (!auth) return unauthorizedResponse();

    const service = await prisma.service.findUnique({ where: { id } });
    if (!service) return notFoundResponse("Service");
    if (auth.role !== "ADMIN" && service.vendorId !== auth.userId) {
      return unauthorizedResponse();
    }

    const { name, description, price, duration, categoryId, imageUrl, isActive } = await request.json();

    const updated = await prisma.service.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(price !== undefined && { price: parseFloat(price) }),
        ...(duration !== undefined && { duration: parseInt(duration) }),
        ...(categoryId !== undefined && { categoryId }),
        ...(imageUrl !== undefined && { imageUrl }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return successResponse({ service: updated });
  } catch (error) {
    console.error("Service update error:", error);
    return errorResponse("Failed to update service", 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const auth = getAuthFromRequest(request);
    if (!auth) return unauthorizedResponse();

    const service = await prisma.service.findUnique({ where: { id } });
    if (!service) return notFoundResponse("Service");
    if (auth.role !== "ADMIN" && service.vendorId !== auth.userId) {
      return unauthorizedResponse();
    }

    await prisma.service.update({
      where: { id },
      data: { isActive: false },
    });

    return successResponse({ message: "Service deactivated" });
  } catch (error) {
    console.error("Service delete error:", error);
    return errorResponse("Failed to delete service", 500);
  }
}
