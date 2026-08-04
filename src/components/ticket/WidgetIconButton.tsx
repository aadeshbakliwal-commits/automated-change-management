import styled from "styled-components";
import { IconButton, getColor } from "@zendesk-ui/react-components";

// The icon-only actions in a widget header read as one set with the text
// buttons beside them, so they take the same ink rather than the quieter grey
// Flora gives an icon button on its own.
const WidgetIconButton = styled(IconButton).attrs({
  isBasic: true,
  isPill: false,
})`
  && {
    color: ${(p) =>
      getColor({ theme: p.theme, variable: "foreground.default" })};
  }
`;

export default WidgetIconButton;
