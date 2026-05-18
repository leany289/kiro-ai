import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Admin
  const email = process.env.ADMIN_EMAIL || "admin@store.com";
  const password = process.env.ADMIN_PASSWORD || "admin123";
  const hashed = await bcrypt.hash(password, 10);

  await prisma.admin.upsert({
    where: { email },
    update: {},
    create: { email, password: hashed, name: "Super Admin" }
  });
  console.log(`Admin ready: ${email} / ${password}`);

  // Categories
  const categories = [
    { name: "Streaming", slug: "streaming", icon: "Tv" },
    { name: "Productivity", slug: "productivity", icon: "Briefcase" },
    { name: "Design", slug: "design", icon: "Palette" },
    { name: "AI Tools", slug: "ai-tools", icon: "Sparkles" },
    { name: "VPN & Security", slug: "vpn-security", icon: "Shield" },
    { name: "Gaming", slug: "gaming", icon: "Gamepad2" }
  ];

  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: c
    });
  }

  const cats = await prisma.category.findMany();
  const byslug = (s: string) => cats.find((c) => c.slug === s)!.id;

  const products = [
    {
      name: "Netflix Premium 1 Bulan",
      slug: "netflix-premium-1-bulan",
      description:
        "Akun Netflix Premium 4K UHD private profile. Garansi full periode, 1 device login, support semua perangkat.",
      price: 35000,
      originalPrice: 65000,
      image:
        "https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=800",
      featured: true,
      categoryId: byslug("streaming")
    },
    {
      name: "Spotify Premium 1 Tahun",
      slug: "spotify-premium-1-tahun",
      description:
        "Akun Spotify Premium full 12 bulan. Bisa download lagu, no ads, kualitas tertinggi.",
      price: 79000,
      originalPrice: 159000,
      image:
        "https://images.unsplash.com/photo-1611339555312-e607c8352fd7?w=800",
      featured: true,
      categoryId: byslug("streaming")
    },
    {
      name: "Disney+ Hotstar 1 Bulan",
      slug: "disney-hotstar-1-bulan",
      description:
        "Akses semua konten Disney+, Marvel, Star Wars dan Pixar. Kualitas 4K.",
      price: 25000,
      image:
        "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?w=800",
      categoryId: byslug("streaming")
    },
    {
      name: "Microsoft 365 Family 1 Tahun",
      slug: "microsoft-365-family",
      description:
        "Microsoft 365 Family untuk 6 user, 1TB OneDrive per user, semua aplikasi Office.",
      price: 199000,
      originalPrice: 1199000,
      image:
        "https://images.unsplash.com/photo-1611926653458-09294b3142bf?w=800",
      featured: true,
      categoryId: byslug("productivity")
    },
    {
      name: "Notion Plus 1 Tahun",
      slug: "notion-plus-1-tahun",
      description:
        "Upgrade workspace Notion menjadi Plus, unlimited blocks dan file uploads.",
      price: 149000,
      image:
        "https://images.unsplash.com/photo-1607706189992-eae578626c86?w=800",
      categoryId: byslug("productivity")
    },
    {
      name: "Adobe Creative Cloud 1 Bulan",
      slug: "adobe-creative-cloud-1-bulan",
      description:
        "Akses penuh semua aplikasi Adobe: Photoshop, Illustrator, Premiere, After Effects.",
      price: 89000,
      originalPrice: 320000,
      image:
        "https://images.unsplash.com/photo-1626785774573-4b799315345d?w=800",
      featured: true,
      categoryId: byslug("design")
    },
    {
      name: "Canva Pro 1 Tahun",
      slug: "canva-pro-1-tahun",
      description:
        "Canva Pro full access, semua template premium, brand kit, magic resize.",
      price: 59000,
      image:
        "https://images.unsplash.com/photo-1626785774625-0b1c2c4eab67?w=800",
      categoryId: byslug("design")
    },
    {
      name: "ChatGPT Plus 1 Bulan",
      slug: "chatgpt-plus-1-bulan",
      description:
        "ChatGPT Plus dengan akses GPT-4, GPT-4o, DALL-E, dan custom GPTs.",
      price: 99000,
      originalPrice: 320000,
      image:
        "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800",
      featured: true,
      categoryId: byslug("ai-tools")
    },
    {
      name: "Midjourney Standard 1 Bulan",
      slug: "midjourney-standard-1-bulan",
      description:
        "Midjourney AI image generator standard plan, unlimited relax mode.",
      price: 159000,
      image:
        "https://images.unsplash.com/photo-1684163761942-e5e9b9e7e0a1?w=800",
      categoryId: byslug("ai-tools")
    },
    {
      name: "NordVPN 1 Tahun",
      slug: "nordvpn-1-tahun",
      description:
        "NordVPN premium 12 bulan, unlimited bandwidth, 6 devices, no log policy.",
      price: 129000,
      image:
        "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800",
      categoryId: byslug("vpn-security")
    },
    {
      name: "Steam Wallet IDR 60K",
      slug: "steam-wallet-60k",
      description: "Top up Steam Wallet 60.000 IDR, instant delivery.",
      price: 58000,
      image:
        "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800",
      categoryId: byslug("gaming")
    },
    {
      name: "Discord Nitro 1 Bulan",
      slug: "discord-nitro-1-bulan",
      description:
        "Discord Nitro full features: HD streaming, custom emojis, server boost x2.",
      price: 39000,
      image:
        "https://images.unsplash.com/photo-1614680376573-df3480f0c6ff?w=800",
      categoryId: byslug("gaming")
    }
  ];

  for (const p of products) {
    const created = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: p
    });
    // seed 5 stock items per product if none
    const count = await prisma.stockItem.count({
      where: { productId: created.id }
    });
    if (count === 0) {
      for (let i = 1; i <= 5; i++) {
        await prisma.stockItem.create({
          data: {
            productId: created.id,
            content: `${p.slug.toUpperCase()}-LICENSE-${Date.now()}-${i}`
          }
        });
      }
    }
  }

  console.log("Seed completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
