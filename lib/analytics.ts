"use client";
import { track } from "@vercel/analytics";
import { readConsent } from "@/components/CookieConsent";
export function trackEvent(name:string,data?:Record<string,string|number|boolean>){
 if(readConsent()?.analytics!==true)return;
 try{track(name,data)}catch{}
}
