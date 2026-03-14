import { ContainerNode, TreeNode, TreeStructure } from "@/types";

export default function deleteLeaf (tree : TreeStructure, leafInstanceId : string): TreeStructure {
  // Don't allow deleting the root if it's the only node
  if (tree.root.type === 'leaf' && tree.all_leaves.length === 1) {
    console.error("Cannot delete the root leaf when it's the only node");
    return tree;
  }
  
  // Deep clone the tree to avoid mutations
  const newTree: TreeStructure = JSON.parse(JSON.stringify(tree));
  
  // Function to update dimensions when promoting a sibling
  const updateRatio = (node : TreeNode , parentRatio : number) => {
    node.ratio = parentRatio;    
  };
  
  // Recursive function to find and delete the target leaf
  const findAndDelete = (node: TreeNode, parentNode: ContainerNode | null, childIndex = -1, grandparentNode: ContainerNode | null, parentIndex = -1): boolean => {
    if (!node) return false;
    
    // Found the target leaf
    if (node.instanceId === leafInstanceId && node.type === 'leaf') {
      if (!parentNode) {
        return false;
      }
      // Find the sibling
      const siblingIndex = childIndex === 0 ? 1 : 0;
      const sibling = parentNode.children[siblingIndex];
      
      // Store parent's ratio before replacement
      const parentRatio = parentNode.ratio;
      
      // If there's no grandparent, the parent is the root
      if (!grandparentNode) {
        // Replace root with the sibling and give it 100% ratio
        Object.assign(newTree.root, sibling);
        updateRatio(newTree.root, 100);
        
      } else {
        // Replace parent node with sibling in grandparent's children
        grandparentNode.children[parentIndex] = sibling;
        // Update sibling ratio to match the parent it's replacing
        updateRatio(sibling, parentRatio);
      }
      
      // Update all_leaves array
      interface Leaf { instanceId: string; component: string }
      
      const leafIndex = newTree.all_leaves.findIndex((leaf: Leaf) => leaf.instanceId === leafInstanceId);

      if (leafIndex !== -1) {
        newTree.all_leaves.splice(leafIndex, 1);
      }

      if(newTree.root.type === 'leaf'){
        delete (newTree.root as any).children
        delete (newTree.root as any).split
      }

      return true;
    }
    
    // If it's a container, recurse through children
    if (node.type === 'container' && node.children) {
      for (let i = 0; i < node.children.length; i++) {
        if (findAndDelete(node.children[i], node, i, parentNode, childIndex)) {
          return true;
        }
      }
    }
    
    return false;
  };
  
  const success = findAndDelete(newTree.root, null, -1, null, -1);
  
  if (!success) {
    console.error(`Failed to delete leaf with instanceId: ${leafInstanceId}`);
    return tree;
  }
  
  console.log('Updated all_leaves after deletion:', newTree.all_leaves);
  return newTree;
};