// allows import of .txt files in TypeScript
declare module "*.txt" {
    const content: any;
    export default content;
}

declare module "react-dom/client" {
    export function createRoot(container: Element | DocumentFragment): {
        render(children: React.ReactNode): void
        unmount(): void
    }
}
