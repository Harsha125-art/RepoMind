import dagre from "dagre";

const dagreGraph = new dagre.graphlib.Graph();

dagreGraph.setDefaultEdgeLabel(() => ({}));

const nodeWidth = 180;
const nodeHeight = 60;

export function getLayoutedElements(nodes, edges) {

    dagreGraph.setGraph({
        rankdir: "TB",
        ranksep: 90,
        nodesep: 60
    });

    nodes.forEach((node) => {
        dagreGraph.setNode(node.id, {
            width: nodeWidth,
            height: nodeHeight
        });
    });

    edges.forEach((edge) => {
        dagreGraph.setEdge(edge.source, edge.target);
    });

    dagre.layout(dagreGraph);

    const layoutedNodes = nodes.map((node) => {

        const position = dagreGraph.node(node.id);

        node.position = {
            x: position.x - nodeWidth / 2,
            y: position.y - nodeHeight / 2
        };

        return node;
    });

    return {
        nodes: layoutedNodes,
        edges
    };
}