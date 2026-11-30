import clsx from "clsx";
import { ActivityIndicator, ActivityIndicatorProps } from "react-native";

interface StyledActivityIndicatorProps extends ActivityIndicatorProps {
  colorClassName?: string;
}

const StyledActivityIndicator = ({
  size,
  colorClassName,
  className,
  ...props
}: StyledActivityIndicatorProps) => {
  return (
    <ActivityIndicator
      {...props}
      size={size ?? "large"}
      className={clsx(className, colorClassName ?? "color-highlight")}
    />
  );
};
export default StyledActivityIndicator;
