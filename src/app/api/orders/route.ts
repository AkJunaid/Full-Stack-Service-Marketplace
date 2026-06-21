import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthFromRequest } from "@/lib/auth";
import { successResponse, errorResponse, unauthorizedResponse, notFoundResponse } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    const auth = getAuthFromRequest(request);
    if (!auth) return unauthorizedResponse();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "";

    const where: Record<string, unknown> = {};

    if (auth.role === "USER") {
      where.userId = auth.userId;
    } else if (auth.role === "VENDOR") {
      where.service = { vendorId: auth.userId };
    }
    // ADMIN sees all orders

    if (status) where.status = status;

    const orders = await prisma.order.findMany({
      where,
      include: {
        service: {
          select: { id: true, name: true, price: true, imageUrl: true },
        },
        user: { select: { id: true, name: true, email: true } },
        payment: { select: { status: true, method: true, transactionId: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return successResponse({ orders });
  } catch (error) {
    console.error("Orders fetch error:", error);
    return errorResponse("Failed to fetch orders", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = getAuthFromRequest(request);
    if (!auth) return unauthorizedResponse();

    const { serviceId, notes } = await request.json();
    if (!serviceId) return errorResponse("Service ID is required");

    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    if (!service) return notFoundResponse("Service");
    if (!service.isActive) return errorResponse("Service is not available");
    if (service.vendorId === auth.userId) {
      return errorResponse("You cannot order your own service");
    }

    const order = await prisma.order.create({
      data: {
        userId: auth.userId,
        serviceId,
        totalAmount: service.price,
        notes,
      },
    });

    return successResponse({ order }, 201);
  } catch (error) {
    console.error("Order create error:", error);
    return errorResponse("Failed to create order", 500);
  }
}
