/** Public entry point for cross-feature UI primitives. Feature/domain components stay local. */
export {
  AppAvatar,
  AppBadge,
  AppButton,
  AppCard,
  AppChip,
  AppDivider,
  AppIconButton,
  AppInput,
  AppListItem,
  MenuItem,
  MenuSection,
  AppPasswordInput,
  AppSearchInput,
  AppSection,
  AppSectionHeader,
  AppSectionTitle,
  AppTabs,
  AppText,
} from './AppPrimitives';
export { AppErrorState, AppLoadingState, AppOfflineState } from '@/components/FeedbackStates';
export type { AppErrorVariant } from '@/components/FeedbackStates';
export { AppEmptyState } from '@/components/EmptyState';
export type {
  AppAvatarProps,
  AppBadgeProps,
  AppButtonProps,
  AppCardProps,
  AppChipProps,
  AppIconButtonProps,
  AppInputProps,
  AppListItemProps,
  MenuItemProps,
  MenuSectionProps,
  AppPasswordInputProps,
  AppSearchInputProps,
  AppSectionProps,
  AppTabItem,
  AppTabsProps,
  AppTextProps,
} from './AppPrimitives';
