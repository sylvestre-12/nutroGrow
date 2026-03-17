// scripts/set-default-avatar.ts
import { prisma } from "@/lib/db";

async function setDefaultAvatar() {
  const result = await prisma.profile.updateMany({
    where: { avatarUrl: null },
    data: { avatarUrl: "/uploads/userprofile.png" },
  });
  console.log("Profiles updated:", result.count);
}

setDefaultAvatar()
  .then(() => console.log("✅ Done"))
  .catch((err) => console.error(err))
  .finally(() => process.exit(0));
