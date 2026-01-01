type PageHeaderProps = {
  title: string;
  description: string;
};

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <div className="space-y-1.5">
      <h1 className="text-2xl font-bold tracking-tight font-headline md:text-3xl">{title}</h1>
      <p className="text-muted-foreground text-sm md:text-base">{description}</p>
    </div>
  );
}
