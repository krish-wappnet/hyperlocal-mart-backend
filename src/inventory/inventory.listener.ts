import { OnEvent } from '@nestjs/event-emitter';
import { Injectable } from '@nestjs/common';
import { InventoryService } from './inventory.service';

@Injectable()
export class InventoryListener {
  constructor(private readonly inventoryService: InventoryService) {}

  @OnEvent('order.created')
  async handleOrderCreated(payload: any) {
    await this.inventoryService.reduceStock(payload);
  }

  @OnEvent('order.cancelled')
  async handleOrderCancelled(payload: any) {
    await this.inventoryService.restoreStock(payload);
  }
}
