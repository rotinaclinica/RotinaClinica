import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard/", "/admin/", "/api/", "/setup/", "/sair/", "/pedido/", "/recuperar-senha", "/redefinir-senha", "/conta-apagada", "/verificar-admin"],
      },
    ],
    sitemap: "https://www.rotinaclinica.com/sitemap.xml",
  };
}
