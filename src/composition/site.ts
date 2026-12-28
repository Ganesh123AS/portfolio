const address = process.env.NEXT_PUBLIC_MAIN_SITE;

export const mainSite: string | undefined = address === "" ? undefined : address;
