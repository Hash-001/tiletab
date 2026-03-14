import { TreeStructure, TreeNode, ContainerNode, LeafNode } from "@/types";
import { v4 as uuidv4 } from 'uuid';

// Generate unique instance ID
const generateInstanceId = (): string => uuidv4();

export default function splitLeaf(
  tree: TreeStructure, 
  leafInstanceId: string, 
  splitType: 'horizontal' | 'vertical', 
  position: 'top' | 'bottom' | 'left' | 'right', 
  newComponent: string,
  newInstanceId?: string // Optional - if not provided, will be generated
): TreeStructure {
  // Deep clone the tree to avoid mutations
  const newTree: TreeStructure = JSON.parse(JSON.stringify(tree));
  
  // Generate instanceId for the new component if not provided
  const instanceIdForNewComponent = newInstanceId || generateInstanceId();
  // Generate instanceId for the new container
  const containerInstanceId = generateInstanceId();
  
  // Recursive function to find and split the target leaf
  const findAndSplit = (node: TreeNode, parentNode?: ContainerNode, childIndex?: number): boolean => {
    if (!node) return false;
    
    // Found the target leaf
    if (node.instanceId === leafInstanceId && node.type === 'leaf') {
      // Store the original component and instanceId
      const originalComponent = node.component_connected;
      const originalInstanceId = node.instanceId;
      
      // Convert leaf to container
      const containerNode = node as unknown as ContainerNode;
      containerNode.type = 'container';
      containerNode.split = splitType;
      containerNode.instanceId = containerInstanceId;
      delete (node as any).component_connected;
      
      // Create two new leaf nodes with unique instanceIds
      const child1: LeafNode = {
        instanceId: generateInstanceId(),
        type: 'leaf',
        ratio: 50,
        component_connected: ''
      };
      
      const child2: LeafNode = {
        instanceId: generateInstanceId(),
        type: 'leaf',
        ratio: 50,
        component_connected: ''
      };
      
      // Assign components based on position
      if (position === 'top' || position === 'left') {
        child1.component_connected = newComponent;
        child1.instanceId = instanceIdForNewComponent;
        child2.component_connected = originalComponent;
        child2.instanceId = originalInstanceId;
      } else {
        child1.component_connected = originalComponent;
        child1.instanceId = originalInstanceId;
        child2.component_connected = newComponent;
        child2.instanceId = instanceIdForNewComponent;
      }
      
      // Add children to the new container
      containerNode.children = [child1, child2];
      
      // Update all_leaves array - remove old leaf, add new leaves
      const leafIndex = newTree.all_leaves.findIndex(leaf => leaf.instanceId === leafInstanceId);

      const newLeaf1 = { instanceId: child1.instanceId, component: child1.component_connected };
      const newLeaf2 = { instanceId: child2.instanceId, component: child2.component_connected };

      if (leafIndex !== -1) {
        newTree.all_leaves.splice(leafIndex, 1, newLeaf1, newLeaf2);
      }
      
      return true;
    }
    
    // If it's a container, recurse through children
    if (node.type === 'container' && node.children) {
       for (let i = 0; i < node.children.length; i++) {
         if(findAndSplit(node.children[i], node, i))
          return true;
       }
     }
    
    return false;
  };
  
  const success = findAndSplit(newTree.root);
  
  if (!success) {
    console.error(`Failed to split leaf with instanceId: ${leafInstanceId}. Make sure it exists and is a leaf node.`);
    return tree; // Return original tree if split failed
  }
  
  console.log('Updated all_leaves:', newTree.all_leaves);
  return { 
    ...newTree,
    // Return the new instanceId so the caller can use it to create ComponentStore entry
    _newInstanceId: instanceIdForNewComponent 
  } as TreeStructure & { _newInstanceId: string };
};