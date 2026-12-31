import { cn } from "@/lib/utils";

export const BentoGrid = ({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) => {
  return (
    <div
      className={cn(
        "mx-auto grid max-w-7xl grid-cols-1 gap-5 md:auto-rows-[18rem] md:grid-cols-3",
        className,
      )}
    >
      {children}
    </div>
  );
};

export const BentoGridItem = ({
  className,
  title,
  description,
  header,
  icon,
}: {
  className?: string;
  title?: string | React.ReactNode;
  description?: string | React.ReactNode;
  header?: React.ReactNode;
  icon?: React.ReactNode;
}) => {
  return (
    <div
      className={cn(
        "group/bento row-span-1 flex flex-col justify-between space-y-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6 shadow-sm transition-all duration-300 hover:shadow-xl hover:border-primary/30 hover:-translate-y-1",
        className,
      )}
    >
      {header}
      <div className="transition duration-300 group-hover/bento:translate-x-1">
        {icon && (
          <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-secondary-container text-secondary transition-colors group-hover/bento:bg-primary group-hover/bento:text-on-primary">
            {icon}
          </div>
        )}
        <div className="font-display text-lg font-bold text-charcoal-text">
          {title}
        </div>
        <div className="font-body mt-1 text-sm text-on-surface-variant leading-relaxed">
          {description}
        </div>
      </div>
    </div>
  );
};
