import { create } from "zustand";
import { persist } from "zustand/middleware";
import deleteLeaf from "../functions/deletefunction";
import splitLeaf from "../functions/splitfunction";
import resize from "../functions/resizefunction";
import { TreeStructure, TreeNode } from "@/types";
import { useComponentStore } from "./ComponentStore";
import { v4 as uuidv4 } from 'uuid';

// Generate unique instance ID
const generateInstanceId = (): string => uuidv4();

// Initial instance ID for the root leaf
const initialInstanceId = generateInstanceId();

export interface TreeActions {
  splitNode: (leafInstanceId: string, splitType: 'horizontal' | 'vertical', position: 'top' | 'bottom' | 'left' | 'right', newComponent: string, sourceSettings?: Record<string, any>) => void;
  deleteNode: (leafInstanceId: string, permanent?: boolean) => void;
  resizeNode: (containerInstanceId: string, ratio1: number, ratio2: number) => void;
  changeNodeComponent: (leafInstanceId: string, newComponent: string) => void;
  swapNodes: (instanceIdA: string, instanceIdB: string) => void;
}

export interface TreeStoreState {
  tree: TreeStructure;
  actions: TreeActions;
}

const useTreeStore = create<TreeStoreState>()(
    persist(
        (set, get) => ({
            tree: {
                all_leaves: [
                    {
                        instanceId: initialInstanceId,
                        component: "GoogleSearch",
                    },
                ],

                root: {
                    instanceId: initialInstanceId,
                    ratio: 100,
                    type: "leaf",
                    component_connected: "GoogleSearch",
                } as TreeNode,
            },

            actions: {
                splitNode: (leafInstanceId, splitType, position, newComponent, sourceSettings) => {
                    // Generate instanceId for the new component
                    const newInstanceId = generateInstanceId();
                    
                    // Add component to ComponentStore
                    if (newComponent) {
                        if (sourceSettings) {
                            // If we have settings from a drag & drop operation, we use them directly
                            // However, we need a special way to inject them or we just use addComponent
                            useComponentStore.getState().addComponent(newInstanceId, newComponent, sourceSettings);
                        } else {
                            useComponentStore.getState().addComponent(newInstanceId, newComponent);
                        }
                    }
                    
                    set((state) => ({
                        tree: splitLeaf(
                            state.tree,
                            leafInstanceId,
                            splitType,
                            position,
                            newComponent,
                            newInstanceId
                        ),
                    }));
                },

                deleteNode: (leafInstanceId, permanent = false) => {
                    const state = get();
                    // Find the leaf to get its instanceId before deleting
                    const leafInfo = state.tree.all_leaves.find(l => l.instanceId === leafInstanceId);
                    
                    if (permanent && leafInfo?.instanceId) {
                        // Remove from ComponentStore (permanent delete)
                        useComponentStore.getState().removeComponent(leafInfo.instanceId);
                    }
                    
                    set((state) => ({
                        tree: deleteLeaf(state.tree, leafInstanceId),
                    }));
                },

                resizeNode: (containerInstanceId, ratio1, ratio2) =>
                    set((state) => ({
                        tree: resize(state.tree, containerInstanceId, ratio1, ratio2),
                    })),

                changeNodeComponent: (leafInstanceId, newComponent) => {
                    // Make sure component data is in store
                    if (newComponent) {
                        useComponentStore.getState().addComponent(leafInstanceId, newComponent);
                    }
                    
                    set((state) => {
                        const newTree = JSON.parse(JSON.stringify(state.tree));
                        
                        // Recursive func to find and update
                        const updateNode = (node: any): boolean => {
                            if (node.instanceId === leafInstanceId && node.type === 'leaf') {
                                node.component_connected = newComponent;
                                return true;
                            }
                            if (node.type === 'container' && node.children) {
                                return updateNode(node.children[0]) || updateNode(node.children[1]);
                            }
                            return false;
                        };
                        
                        updateNode(newTree.root);
                        
                        // update leaves manifest
                        const leafIndex = newTree.all_leaves.findIndex((l: any) => l.instanceId === leafInstanceId);
                        if (leafIndex !== -1) {
                            newTree.all_leaves[leafIndex].component = newComponent;
                        } else {
                            newTree.all_leaves.push({ instanceId: leafInstanceId, component: newComponent });
                        }
                        
                        return { tree: newTree };
                    });
                },

                swapNodes: (instanceIdA, instanceIdB) => {
                    set((state) => {
                        const newTree = JSON.parse(JSON.stringify(state.tree));
                        
                        let nodeA: any = null;
                        let nodeB: any = null;

                        // Find both nodes
                        const findNodes = (node: any) => {
                            if (node.type === 'leaf') {
                                if (node.instanceId === instanceIdA) nodeA = node;
                                if (node.instanceId === instanceIdB) nodeB = node;
                            }
                            if (node.type === 'container' && node.children) {
                                findNodes(node.children[0]);
                                findNodes(node.children[1]);
                            }
                        };
                        
                        findNodes(newTree.root);

                        if (nodeA && nodeB) {
                            // Swap their connection names in the tree
                            const tempComponent = nodeA.component_connected;
                            nodeA.component_connected = nodeB.component_connected;
                            nodeB.component_connected = tempComponent;
                            
                            // Swap their instance IDs to effectively swap their ComponentStore data pointers
                            nodeA.instanceId = instanceIdB;
                            nodeB.instanceId = instanceIdA;

                            // Update the leaves manifest
                            const idxA = newTree.all_leaves.findIndex((l: any) => l.instanceId === instanceIdA);
                            const idxB = newTree.all_leaves.findIndex((l: any) => l.instanceId === instanceIdB);
                            
                            if (idxA !== -1 && idxB !== -1) {
                                // Swap logic for all_leaves array
                                const tempAllLeafComp = newTree.all_leaves[idxA].component;
                                newTree.all_leaves[idxA].component = newTree.all_leaves[idxB].component;
                                newTree.all_leaves[idxB].component = tempAllLeafComp;
                            }
                        }

                        return { tree: newTree };
                    });
                },
            },
        }),
        {
            name: "tree-storage-v3", // Bump version to avoid conflicts with old schema
            partialize: (state) => ({ tree: state.tree }),
        }
    )
);

// Initialize the root component in ComponentStore if not already present
const initializeRootComponent = () => {
    const tree = useTreeStore.getState().tree;
    const componentStore = useComponentStore.getState();
    
    // Check all leaves and ensure they have ComponentStore entries
    tree.all_leaves.forEach((leaf) => {
        if (leaf.instanceId && !componentStore.getComponent(leaf.instanceId)) {
            componentStore.addComponent(leaf.instanceId, leaf.component);
        }
    });
};

// Call initialization after a small delay to ensure stores are ready
setTimeout(initializeRootComponent, 0);

const useTree = (): TreeStructure => {
    return useTreeStore((state) => state.tree);
};

const useAll_leaves = (): TreeStructure['all_leaves'] => {
    return useTreeStore((state) => state.tree.all_leaves);
};

const useNodeByInstanceId = (instanceId: string): TreeNode | undefined => {
    const findNode = (node: TreeNode, targetId: string): TreeNode | undefined => {
        if (node.instanceId === targetId) return node;
        if (node.type === 'container' && node.children) {
            for (let child of node.children) {
                const found = findNode(child, targetId);
                if (found) return found;
            }
        }
        return undefined;
    };

    return useTreeStore((state) => findNode(state.tree.root, instanceId));
};

const useDelete = (): TreeActions['deleteNode'] => useTreeStore((state) => state.actions.deleteNode);

const useSplit = (): TreeActions['splitNode'] => useTreeStore((state) => state.actions.splitNode);

const useResize = (): TreeActions['resizeNode'] => useTreeStore((state) => state.actions.resizeNode);

const useChangeComponent = (): TreeActions['changeNodeComponent'] => useTreeStore((state) => state.actions.changeNodeComponent);

export default useTreeStore;

export { useTree, useAll_leaves, useNodeByInstanceId, useDelete, useSplit, useResize, useChangeComponent };
