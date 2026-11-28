import { EventEmitter } from "node:events";

export type RealtimeProviderKind =
  | "sse"
  | "websocket"
  | "pusher"
  | "ably"
  | "supabase";

export interface RealtimeOrderEvent {
  readonly type: "ORDER_UPDATED" | "DELIVERY_UPDATED";
  readonly orderNumber: string;
  readonly orderStatus: string;
  readonly deliveryStatus?: string;
  readonly hasLiveGps?: boolean;
  readonly timestamp: string;
}

export interface RealtimeTransport {
  readonly provider: RealtimeProviderKind;
  publishOrderUpdate(event: RealtimeOrderEvent): void;
  subscribeOrder(
    orderNumber: string,
    listener: (event: RealtimeOrderEvent) => void
  ): () => void;
}

class InProcessSseTransport implements RealtimeTransport {
  readonly provider: RealtimeProviderKind = "sse";
  private readonly emitter = new EventEmitter();

  constructor() {
    this.emitter.setMaxListeners(200);
  }

  publishOrderUpdate(event: RealtimeOrderEvent): void {
    this.emitter.emit(`order:${event.orderNumber.toUpperCase()}`, event);
  }

  subscribeOrder(
    orderNumber: string,
    listener: (event: RealtimeOrderEvent) => void
  ): () => void {
    const channel = `order:${orderNumber.toUpperCase()}`;
    this.emitter.on(channel, listener);
    return () => {
      this.emitter.off(channel, listener);
    };
  }
}

const globalForRealtime = globalThis as unknown as {
  zapataRealtime?: RealtimeTransport;
};

export function getRealtimeTransport(): RealtimeTransport {
  if (!globalForRealtime.zapataRealtime) {
    globalForRealtime.zapataRealtime = new InProcessSseTransport();
  }
  return globalForRealtime.zapataRealtime;
}
