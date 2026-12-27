const LOCAL_HOSTS = ["localhost", "127.0.0.1"];

/**
 * Points the app at the throwaway test database and switches WhatsApp off. Call it before importing
 * the app. The WhatsApp values are emptied, not deleted, so a `.env` file cannot fill them in again.
 */
export function prepareLocalDatabase(url: string) {
  if (!LOCAL_HOSTS.includes(new URL(url).hostname)) throw new Error("TEST_DATABASE_URL must be a local database");
  Object.assign(process.env, {
    DATABASE_URL: url,
    DATABASE_URL_UNPOOLED: url,
    WHATSAPP_TOKEN: "",
    WHATSAPP_PHONE_NUMBER_ID: "",
    OWNER_WHATSAPP: "",
    WHATSAPP_TEMPLATE_NEW_LEAD: "",
  });
}
