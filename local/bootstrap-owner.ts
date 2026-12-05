// Run privately against a newly provisioned remote database; do not deploy the owner password.
const { DATABASE_URL, DATABASE_AUTH_TOKEN, POS_OWNER_NAME, POS_OWNER_USERNAME, POS_OWNER_PASSWORD } = process.env;
if (!DATABASE_URL || !/^(libsql|https):\/\//.test(DATABASE_URL) || !DATABASE_AUTH_TOKEN || !POS_OWNER_NAME || POS_OWNER_NAME.trim().length < 2 || !POS_OWNER_USERNAME || !/^[\w.-]{3,32}$/.test(POS_OWNER_USERNAME) || !POS_OWNER_PASSWORD || POS_OWNER_PASSWORD.length < 14) {
  console.error("Provide remote DATABASE_URL, DATABASE_AUTH_TOKEN, POS_OWNER_NAME, POS_OWNER_USERNAME and a POS_OWNER_PASSWORD of at least 14 characters in a private environment.");
  process.exit(1);
}
const { createFirstOwner } = await import("../packages/web/src/api/util/first-owner");
const owner = await createFirstOwner({ fullName: POS_OWNER_NAME, username: POS_OWNER_USERNAME, password: POS_OWNER_PASSWORD });
if (!owner) { console.error("Owner setup refused: this database already contains an account."); process.exit(1); }
console.log("First owner created. Remove the temporary bootstrap variables.");
