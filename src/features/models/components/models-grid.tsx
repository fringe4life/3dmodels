import { css } from "@styled-system/css";
import type { Route } from "next";
import { GenericComponent } from "@/components/generic-component";
import { ModelCard } from "@/features/models/components/model-card";
import { modelsGrid } from "@/features/models/components/models-grid.styles";
import { modelDetailHref } from "@/features/models/utils/back-link-from-search-params";
import type { IsAuthenticated } from "@/lib/auth/types";
import type { Prettify } from "@/types";
import type { ModelWithLikeStatus } from "../types";

type ModelsGridProps = Prettify<
  IsAuthenticated & {
    models: ModelWithLikeStatus[];
    returnTo: Route;
  }
>;

const ModelsGrid = ({ isAuthenticated, models, returnTo }: ModelsGridProps) => {
  const renderModelCardProps = (model: ModelWithLikeStatus, index: number) => ({
    href: modelDetailHref(model.slug, returnTo),
    isAuthenticated,
    model,
    priority: index < 4,
  });
  return (
    <div className={css({ paddingBlockEnd: 8 })}>
      <GenericComponent
        Component={ModelCard}
        className={modelsGrid}
        items={models}
        renderProps={renderModelCardProps}
      />
    </div>
  );
};

export { ModelsGrid };
