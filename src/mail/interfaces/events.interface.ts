// Formas de los eventos que llegan por NATS (los emiten auth-ms y orders-ms)

export interface UserRegisteredEvent {
  id: string;
  name: string;
  email: string;
}

export interface OrderItemPayload {
  eventId: number;
  eventTitle: string;
  eventDate: string | null;
  quantity: number;
  price: number;
}

export interface OrderPayload {
  id: string;
  customerName: string;
  customerEmail: string;
  totalAmount: number;
  totalItems: number;
  currency: string;
  status: string;
  createdAt: string;
  orderItems: OrderItemPayload[];
}

export interface OrderCreatedEvent extends OrderPayload {
  paymentUrl: string | null;
}

export interface OrderPaidEvent extends OrderPayload {
  receiptUrl: string;
}

export interface OrderStatusChangedEvent extends OrderPayload {
  previousStatus: string;
}
