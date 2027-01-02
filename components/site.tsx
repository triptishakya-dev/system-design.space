import Link from "@/components/navigation-link";
import type { ReactNode } from "react";
import { Header } from "./header";
import { Footer } from "./footer";
export { Footer };
export function Shell({children}:{children:ReactNode}){return <><Header/><main>{children}</main><Footer/></>}
export function Eyebrow({children}:{children:ReactNode}){return <div className="eyebrow"><span className="eyebrow-dot"/>{children}</div>}
export function SectionHeading({eyebrow,title,copy,href,link}:{eyebrow:string;title:string;copy?:string;href?:string;link?:string}){return <div className="section-heading"><div><Eyebrow>{eyebrow}</Eyebrow><h2>{title}</h2>{copy&&<p>{copy}</p>}</div>{href&&<Link className="text-link" href={href}>{link||"Explore all"} <span>↗</span></Link>}</div>}
export function Arrow(){return <span className="arrow">↗</span>}
export function Card({children,className=""}:{children:ReactNode;className?:string}){return <div className={`card ${className}`}>{children}</div>}
export function ButtonLink({href,children,secondary=false}:{href:string;children:ReactNode;secondary?:boolean}){return <Link className={`button ${secondary?"button-secondary":""}`} href={href}>{children}<span>↗</span></Link>}
export function Metric({value,label}:{value:string;label:string}){return <div className="metric"><strong>{value}</strong><span>{label}</span></div>}
