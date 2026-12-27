// Work done after a response has gone out. Nothing here may throw. The daily run retries the list and
// the contact sync, and stops the sequence for a request that was missed here (docs/email-list.md).
import { notifyOwnerNewSubscriber } from "../booking/notify-owner";
import { syncContact } from "./contacts";
import { errorName } from "./resend";
import { sendListNow } from "./send";
import { recordRequest } from "./subscribers";

async function quietly(what: string, task: () => Promise<unknown>) {
  try {
    await task();
  } catch (e) {
    console.error(`[lista] ${what} failed:`, errorName(e));
  }
}

/** After a sign-up: the list, the owner's alert for a new person, then the copy for Resend. */
export async function deliverSignUp({ id, isNew }: { id: string; isNew: boolean }) {
  await quietly("sending", () => sendListNow(id));
  if (isNew) await quietly("owner alert", () => notifyOwnerNewSubscriber(id));
  await quietly("contact sync", () => syncContact(id));
}

/** After an unsubscribe or a new consent. */
export const syncLater = (id: string) => quietly("contact sync", () => syncContact(id));

/** After a cleaning request with an email: stop the sequence and keep a tick on the request form. */
export async function noteRequest(input: Parameters<typeof recordRequest>[0]) {
  await quietly("recording a request", async () => {
    const id = await recordRequest(input);
    if (id) await syncContact(id);
  });
}
