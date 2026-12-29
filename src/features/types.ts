import type { ComponentType } from "react";

export interface SectionProps { rest: string[] }
export type ModuleImpl = Record<string, ComponentType<SectionProps>>;
