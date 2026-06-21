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
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        service: {
          select: { id: true, name: true, price: true, imageUrl: true, description: true },
        },
        user: { select: { id: true, name: true, email: true, phone: true } },
        payment: true,
      },
    });

    if (!order) return notFoundResponse("Order");
    return successResponse({ order });
  } catch (error) {
    console.error("Order fetch error:", error);
    return errorResponse("Failed to fetch order", 500);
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

    const order = await prisma.order.findUnique({
      where: { id },
      include: { service: true },
    });
    if (!order) return notFoundResponse("Order");

    const { status } = await request.json();
    const validStatuses = ["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"];

    if (!validStatuses.includes(status)) {
      return errorResponse("Invalid status");
    }

    if (auth.role === "VENDOR" && order.service.vendorId !== auth.userId) {
      return unauthorizedResponse();
    }

    const updated = await prisma.order.update({
      where: { id },
      data: { status },
    });

    return successResponse({ order: updated });
  } catch (error) {
    console.error("Order update error:", error);
    return errorResponse("Failed to update order", 500);
  }
}
