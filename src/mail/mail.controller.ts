import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { MailService } from './mail.service';
import type {
  OrderCreatedEvent,
  OrderPaidEvent,
  OrderStatusChangedEvent,
  UserRegisteredEvent,
} from './interfaces/events.interface';
import {
  orderCreatedTemplate,
  orderPaidTemplate,
  orderStatusTemplate,
  welcomeTemplate,
} from './templates';

/**
 * mail-ms solo ESCUCHA eventos (EventPattern). Nadie le hace `send`,
 * así que si este servicio está caído el resto del sistema sigue funcionando.
 */
@Controller()
export class MailController {
  constructor(private readonly mailService: MailService) {}

  @EventPattern('user.registered')
  userRegistered(@Payload() user: UserRegisteredEvent) {
    return this.mailService.send(user.email, welcomeTemplate(user));
  }

  @EventPattern('order.created')
  orderCreated(@Payload() order: OrderCreatedEvent) {
    return this.mailService.send(
      order.customerEmail,
      orderCreatedTemplate(order),
    );
  }

  @EventPattern('order.paid')
  orderPaid(@Payload() order: OrderPaidEvent) {
    return this.mailService.send(order.customerEmail, orderPaidTemplate(order));
  }

  @EventPattern('order.status.changed')
  orderStatusChanged(@Payload() order: OrderStatusChangedEvent) {
    return this.mailService.send(
      order.customerEmail,
      orderStatusTemplate(order),
    );
  }
}
