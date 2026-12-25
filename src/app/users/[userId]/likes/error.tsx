"use client";

import type { ErrorInfo } from "next/error";

import { ResetButton } from "@/components/form/reset-button";
import { UnsuccessfulState } from "@/components/not-found/unsuccessful-state";
import { LIKED_ERROR_LIST } from "@/features/models/likes/constants";

const LikesError = ({ retry }: ErrorInfo) => (
  <UnsuccessfulState
    action={<ResetButton onClick={retry} />}
    heading="Failed to load your liked models"
    isError
    listItems={LIKED_ERROR_LIST}
    subheading="Something went wrong while loading the models you liked."
  />
);

export default LikesError;
