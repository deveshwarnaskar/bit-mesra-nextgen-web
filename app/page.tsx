import { HomeV7 } from "@/components/HomeV7";
import { FACULTY } from "@/lib/data";

export default function Home(){return <HomeV7 facultyCount={FACULTY.length}/>;}
