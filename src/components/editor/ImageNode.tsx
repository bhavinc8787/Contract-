import {
  DecoratorNode,
  type DOMExportOutput,
  type LexicalNode,
  type NodeKey,
  type SerializedLexicalNode,
  type Spread,
  $applyNodeReplacement,
} from 'lexical';

export type SerializedImageNode = Spread<
  { src: string; altText: string; width: number | 'inherit'; height: number | 'inherit' },
  SerializedLexicalNode
>;

export class ImageNode extends DecoratorNode<JSX.Element> {
  __src: string;
  __altText: string;
  __width: number | 'inherit';
  __height: number | 'inherit';

  static getType(): string {
    return 'image';
  }

  static clone(node: ImageNode): ImageNode {
    return new ImageNode(node.__src, node.__altText, node.__width, node.__height, node.__key);
  }

  constructor(src: string, altText: string, width?: number | 'inherit', height?: number | 'inherit', key?: NodeKey) {
    super(key);
    this.__src = src;
    this.__altText = altText;
    this.__width = width || 'inherit';
    this.__height = height || 'inherit';
  }

  createDOM(): HTMLElement {
    const div = document.createElement('div');
    div.style.display = 'inline-block';
    div.style.margin = '8px 0';
    return div;
  }

  updateDOM(): false {
    return false;
  }

  exportDOM(): DOMExportOutput {
    const img = document.createElement('img');
    img.setAttribute('src', this.__src);
    img.setAttribute('alt', this.__altText);
    if (typeof this.__width === 'number') img.style.width = `${this.__width}px`;
    if (typeof this.__height === 'number') img.style.height = `${this.__height}px`;
    img.style.maxWidth = '100%';
    img.style.borderRadius = '8px';
    return { element: img };
  }

  static importJSON(serializedNode: SerializedImageNode): ImageNode {
    const { src, altText, width, height } = serializedNode;
    return $createImageNode({ src, altText, width, height });
  }

  exportJSON(): SerializedImageNode {
    return {
      type: 'image',
      version: 1,
      src: this.__src,
      altText: this.__altText,
      width: this.__width,
      height: this.__height,
    };
  }

  decorate(): JSX.Element {
    return (
      <img
        src={this.__src}
        alt={this.__altText}
        style={{
          maxWidth: '100%',
          width: typeof this.__width === 'number' ? `${this.__width}px` : undefined,
          height: typeof this.__height === 'number' ? `${this.__height}px` : undefined,
          borderRadius: '8px',
          margin: '8px 0',
          display: 'block',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        }}
        draggable={false}
      />
    );
  }
}

export function $createImageNode({
  src,
  altText = '',
  width,
  height,
}: {
  src: string;
  altText?: string;
  width?: number | 'inherit';
  height?: number | 'inherit';
}): ImageNode {
  return $applyNodeReplacement(new ImageNode(src, altText, width, height));
}

export function $isImageNode(node: LexicalNode | null | undefined): node is ImageNode {
  return node instanceof ImageNode;
}
