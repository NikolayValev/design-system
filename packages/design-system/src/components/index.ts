// ---------------------------------------------------------------------------
// Core primitives — the professional baseline. Token-driven, accessible,
// no per-theme branches. These are the components most apps build on.
// ---------------------------------------------------------------------------
export { Button } from './Button';
export type { ButtonProps } from './Button';

export { Card, CardHeader, CardTitle, CardContent } from './Card';
export type { CardProps, CardHeaderProps, CardTitleProps, CardContentProps } from './Card';

export { Input } from './Input';
export type { InputProps } from './Input';

export { Textarea } from './Textarea';
export type { TextareaProps } from './Textarea';

export { Checkbox } from './Checkbox';
export type { CheckboxProps } from './Checkbox';

export { Label } from './Label';
export type { LabelProps } from './Label';

export { Field } from './Field';
export type { FieldProps } from './Field';

export { RadioGroup, Radio } from './RadioGroup';
export type { RadioGroupProps, RadioProps } from './RadioGroup';

export { Switch } from './Switch';
export type { SwitchProps } from './Switch';

export { Badge } from './Badge';
export type { BadgeProps } from './Badge';

export {
  Dialog,
  DialogTrigger,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from './Dialog';
export type {
  DialogProps,
  DialogTriggerProps,
  DialogCloseProps,
  DialogContentProps,
  DialogHeaderProps,
  DialogFooterProps,
  DialogTitleProps,
  DialogDescriptionProps,
} from './Dialog';

export { Popover, PopoverTrigger, PopoverAnchor, PopoverClose, PopoverContent } from './Popover';
export type {
  PopoverProps,
  PopoverTriggerProps,
  PopoverAnchorProps,
  PopoverCloseProps,
  PopoverContentProps,
} from './Popover';

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
} from './DropdownMenu';
export type {
  DropdownMenuProps,
  DropdownMenuTriggerProps,
  DropdownMenuContentProps,
  DropdownMenuItemProps,
  DropdownMenuCheckboxItemProps,
  DropdownMenuRadioGroupProps,
  DropdownMenuRadioItemProps,
  DropdownMenuGroupProps,
  DropdownMenuLabelProps,
  DropdownMenuSeparatorProps,
  DropdownMenuShortcutProps,
} from './DropdownMenu';

export {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SelectGroup,
  SelectLabel,
  SelectSeparator,
} from './Select';
export type {
  SelectProps,
  SelectTriggerProps,
  SelectValueProps,
  SelectContentProps,
  SelectItemProps,
  SelectGroupProps,
  SelectLabelProps,
  SelectSeparatorProps,
} from './Select';

export { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from './Tooltip';
export type {
  TooltipProps,
  TooltipProviderProps,
  TooltipTriggerProps,
  TooltipContentProps,
} from './Tooltip';

export {
  Toaster,
  useToast,
  ToastProvider,
  ToastViewport,
  Toast,
  ToastTitle,
  ToastDescription,
  ToastAction,
  ToastClose,
} from './Toast';
export type {
  ToasterProps,
  ToastOptions,
  ToastProviderProps,
  ToastViewportProps,
  ToastProps,
  ToastTitleProps,
  ToastDescriptionProps,
  ToastActionProps,
  ToastCloseProps,
} from './Toast';

export { Layout } from './Layout';
export type { LayoutProps } from './Layout';

export { Tabs, TabsList, TabsTrigger, TabsContent } from './Tabs';
export type { TabsProps, TabsListProps, TabsTriggerProps, TabsContentProps } from './Tabs';

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from './Accordion';
export type {
  AccordionProps,
  AccordionSingleProps,
  AccordionMultipleProps,
  AccordionItemProps,
  AccordionTriggerProps,
  AccordionContentProps,
} from './Accordion';

// Lists, galleries and facts: the pieces of an index page and the page behind it.
export { FilterGroup } from './FilterGroup';
export type { FilterGroupProps, FilterOption } from './FilterGroup';

export { useQueryParam } from './use-query-param';

export { LinkCard } from './LinkCard';
export type { LinkCardProps } from './LinkCard';

export { LinkList, LinkListItem } from './LinkList';
export type { LinkListProps, LinkListItemProps } from './LinkList';

export { ImageGallery } from './ImageGallery';
export type { ImageGalleryProps, ImageGalleryLabels, GalleryImage } from './ImageGallery';

export { MotionSafeImage } from './MotionSafeImage';
export type { MotionSafeImageProps } from './MotionSafeImage';

export { FactList } from './FactList';
export type { FactListProps, Fact } from './FactList';

// ---------------------------------------------------------------------------
// Expressive / showcase components — atmospheric, theme-driven set used to
// demonstrate the system's range. Separated from the core primitives above.
// ---------------------------------------------------------------------------
export { AestheticOrnaments } from './AestheticOrnaments';
export type { AestheticOrnamentsProps } from './AestheticOrnaments';

export { EditorialHeader } from './EditorialHeader';
export type { EditorialHeaderProps } from './EditorialHeader';

export { GalleryStage } from './GalleryStage';
export type { GalleryStageProps } from './GalleryStage';

export { MediaFrame } from './MediaFrame';
export type { MediaFrameProps } from './MediaFrame';

export { AtmosphereProvider } from './AtmosphereProvider';
export type { AtmosphereProviderProps } from './AtmosphereProvider';

export { NavigationOrb } from './NavigationOrb';
export type { NavigationOrbItem, NavigationOrbProps } from './NavigationOrb';

export { SectionShell } from './SectionShell';
export type { SectionShellProps } from './SectionShell';

export { FeatureTile } from './FeatureTile';
export type { FeatureTileProps } from './FeatureTile';

export { StatChip } from './StatChip';
export type { StatChipProps } from './StatChip';
