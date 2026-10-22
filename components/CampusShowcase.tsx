import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react";
import { CAMPUSES } from "@/data/site";

export function CampusShowcase() {
  return <div className="v39-campus-grid" aria-label="Our six campuses">
    {CAMPUSES.map((campus, index) => <Link key={campus.name} href={campus.href}
      className="v39-campus-frame" aria-label={"Explore BIT " + campus.name}>
      <Image src={index === 0 ? "/media/cinematic/campus-opening.jpg" : campus.image}
        alt={"BIT " + campus.name + " campus"}
        fill sizes="(max-width: 760px) 33vw, (max-width: 1100px) 160px, 190px" />
      <span className="v39-campus-name">BIT {campus.name}<ArrowUpRight aria-hidden="true" /></span>
    </Link>)}
  </div>;
}
