import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthFromRequest } from "@/lib/auth";
import { successResponse, errorResponse, unauthorizedResponse, notFoundResponse } from "@/lib/api-response";

export async function POST(request: NextRequest) {
  try {
    const auth = getAuthFromRequest(request);
    if (!auth) return unauthorizedResponse();

    const { orderId, method } = await request.json();
    if (!orderId) return errorResponse("Order ID is required");

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { payment: true },
    });

    if (!order) return notFoundResponse("Order");
    if (order.userId !== auth.userId) return unauthorizedResponse();
    if (order.payment) return errorResponse("Payment already exists for this order");
    if (order.status !== "PENDING") return errorResponse("Order is not pending");

    // Simulated payment processing - always succeeds in sandbox
    const transactionId = `TXN${Date.now()}${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

    const payment = await prisma.payment.create({
      data: {
        orderId,
        amount: order.totalAmount,
        method: method || "credit_card",
        status: "COMPLETED",
        transactionId,
      },
    });

    // Update order status to CONFIRMED
    await prisma.order.update({
      where: { id: orderId },
      data: { status: "CONFIRMED" },
    });

    return successResponse({
      payment,
      message: "Payment processed successfully (sandbox mode)",
    }, 201);
  } catch (error) {
    console.error("Payment processing error:", error);
    return errorResponse("Payment processing failed", 500);
  }
}
