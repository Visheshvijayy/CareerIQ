import type {Metadata} from "next";
import "./globals.css";
export const metadata:Metadata={title:"AutoMatchAI | Home",description:"Explore automotive engineering and find a car that fits your life.",icons:{icon:"/favicon.svg"}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
