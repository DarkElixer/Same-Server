import { Dialog } from "@base-ui/react/dialog";
import { Drawer } from "@base-ui/react/drawer";
import { PiXBold } from "react-icons/pi";
import styled from "styled-components";
import { fadeIn, swapIn } from "../styles/mixins";
import { IconButton } from "./catalogStyles";
import { MobileSheet } from "./MobileSheet";
import { useMobileSheet } from "./useMobileSheet";

const Shade = styled(Dialog.Backdrop)`
  position: fixed;
  inset: 0;
  z-index: 2100;
  background: rgba(0, 0, 0, 0.6);
  ${fadeIn}
`;

const Popup = styled(Dialog.Popup)`
  position: fixed;
  z-index: 2101;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: min(44rem, 100% - 3.2rem);
  max-height: 90dvh;
  overflow: auto;
  padding: 2rem 2.4rem 2.4rem;
  border-radius: 2.6rem;
  background: ${({ theme }) => theme.colors.surface};
  --from: 0 2rem;
  ${swapIn}

  > header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.2rem;
    margin-bottom: 1.2rem;
  }
  h2 {
    font-size: 2rem;
    line-height: 1.3;
    overflow-wrap: anywhere;
  }
`;

export const SheetBody = styled.div`
  display: grid;
  gap: 2.2rem;
  font-size: 1.5rem;

  > p {
    color: ${({ theme }) => theme.colors.muted};
    line-height: 1.5;
  }
  h3 {
    margin-bottom: 1rem;
    font-size: 1.4rem;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.muted};
  }
  footer {
    display: grid;
    grid-auto-columns: 1fr;
    grid-auto-flow: column;
    gap: 1rem;
  }
  footer > button {
    justify-content: center;
    min-height: 5.2rem;
  }
`;

// Bottom sheet on phones, centred dialog everywhere else.
export default function Sheet({ title, trigger, open, onOpenChange, children }) {
  if (useMobileSheet())
    return (
      <MobileSheet label={title} trigger={trigger} open={open} onOpenChange={onOpenChange}>
        <SheetBody data-sheet-body="">{children}</SheetBody>
      </MobileSheet>
    );
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger render={trigger} />
      <Dialog.Portal>
        <Shade />
        <Popup>
          <header>
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close render={<IconButton type="button" />} aria-label="Close">
              <PiXBold aria-hidden="true" />
            </Dialog.Close>
          </header>
          <SheetBody>{children}</SheetBody>
        </Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function SheetClose(props) {
  const Close = useMobileSheet() ? Drawer.Close : Dialog.Close;
  return <Close {...props} />;
}
