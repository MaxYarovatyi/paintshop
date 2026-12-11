import { notFound } from "next/navigation";
import PageContainer from "@/components/layout/PageContainer";
import { ABOUT_BODY } from "@/lib/brand";

export default function AboutPage(){
    if (!ABOUT_BODY) notFound();
    return (
        <PageContainer className="py-10 md:py-16">
            <h1 className="mb-6 text-heading font-medium text-ink">About</h1>
            <div className="reading space-y-5 text-ink">
                {ABOUT_BODY.map((p, i) => <p key={i}>{p}</p>)}
            </div>
        </PageContainer>
    )
}
