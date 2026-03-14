import React, { memo, CSSProperties, useState } from "react";
import { LeafNode as LeafNodeType } from "@/types";
import { FLEXBIT_REGISTRY } from "@/stores/flexbitRegistry";
import { useComponentStore } from "@/stores/ComponentStore";
import { useChangeComponent, useSplit, useDelete } from "@/stores/Treestore";
import FlexbitList from "@/FlexbitList";
import { MdDelete } from "react-icons/md";
import { IoSettingsOutline } from "react-icons/io5";
import { LuSquareSplitHorizontal, LuSquareSplitVertical } from "react-icons/lu";

export interface LeafNodeProps {
    node: LeafNodeType;
    style: CSSProperties;
    padding: number;
}

const LeafNode = memo(({ node, style, padding }: LeafNodeProps) => {
    // Get component data from ComponentStore using instanceId
    const componentData = useComponentStore((state) => state.getComponent(node.instanceId));
    const definition = FLEXBIT_REGISTRY[node.component_connected];
    const changeComponent = useChangeComponent();
    const splitNode = useSplit();
    const deleteNode = useDelete();
    const updateSettings = useComponentStore((state) => state.updateComponentSettings);
    const [splitMenu, setSplitMenu] = useState<'none' | 'vertical' | 'horizontal'>('none');
    const [showSettings, setShowSettings] = useState(false);

    // Use settings from ComponentStore, fallback to definition defaults
    const settings = componentData?.settings || definition?.defaultSettings;

    return (
        <div
            key={node.instanceId}
            className="bg-gray-900 flex items-center justify-center text-white font-mono text-sm overflow-hidden"
            style={{ ...style, padding: `${padding}px` }}
            data-instance-id={node.instanceId}
        >
            <div 
                className="flex flex-col p-0 border border-gray-700 rounded-2xl h-full w-full overflow-hidden"
                style={{ 
                    opacity: settings?.opacity ?? 1,
                    borderRadius: `${settings?.borderRadius ?? 16}px`,
                }}
            >
                
                <div className="bg-gray-800 w-full text-center h-7 shrink-0 flex justify-between items-center px-2 border-b border-gray-700 cursor-grab active:cursor-grabbing group">

                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity relative" onMouseLeave={() => setSplitMenu('none')}>
                        <button 
                            type="button" 
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => { e.stopPropagation(); setSplitMenu(splitMenu === 'vertical' ? 'none' : 'vertical'); }}
                            className="p-1 hover:bg-gray-700 rounded cursor-pointer flex items-center justify-center" 
                            title="Split Vertical">
                            <LuSquareSplitHorizontal className="w-[14px] h-[14px] text-gray-300" />
                        </button>
                        
                        {splitMenu === 'vertical' && (
                            <div className="absolute top-0 left-0 mt-1 flex gap-1 p-1 bg-gray-800 border border-gray-600 rounded shadow-lg z-50">
                                <button
                                    onPointerDown={(e) => e.stopPropagation()}
                                    onClick={(e) => { e.stopPropagation(); splitNode(node.instanceId, 'vertical', 'left', ''); setSplitMenu('none'); }}
                                    className="px-2 py-1 text-xs bg-gray-700 hover:bg-gray-600 transition-colors rounded text-gray-300 font-medium"
                                >Left</button>
                                <button
                                    onPointerDown={(e) => e.stopPropagation()}
                                    onClick={(e) => { e.stopPropagation(); splitNode(node.instanceId, 'vertical', 'right', ''); setSplitMenu('none'); }}
                                    className="px-2 py-1 text-xs bg-gray-700 hover:bg-gray-600 transition-colors rounded text-gray-300 font-medium"
                                >Right</button>
                            </div>
                        )}

                        <button 
                            type="button" 
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => { e.stopPropagation(); setSplitMenu(splitMenu === 'horizontal' ? 'none' : 'horizontal'); }}
                            className="p-1 hover:bg-gray-700 rounded cursor-pointer flex items-center justify-center" 
                            title="Split Horizontal">
                            <LuSquareSplitVertical className="w-[14px] h-[14px] text-gray-300" />
                        </button>

                        {splitMenu === 'horizontal' && (
                            <div className="absolute top-0 left-6 mt-1 flex flex-col gap-1 p-1 bg-gray-800 border border-gray-600 rounded shadow-lg z-50">
                                <button
                                    onPointerDown={(e) => e.stopPropagation()}
                                    onClick={(e) => { e.stopPropagation(); splitNode(node.instanceId, 'horizontal', 'top', ''); setSplitMenu('none'); }}
                                    className="px-2 py-1 text-xs bg-gray-700 hover:bg-gray-600 transition-colors rounded text-gray-300 w-full font-medium"
                                >Top</button>
                                <button
                                    onPointerDown={(e) => e.stopPropagation()}
                                    onClick={(e) => { e.stopPropagation(); splitNode(node.instanceId, 'horizontal', 'bottom', ''); setSplitMenu('none'); }}
                                    className="px-2 py-1 text-xs bg-gray-700 hover:bg-gray-600 transition-colors rounded text-gray-300 w-full font-medium"
                                >Bottom</button>
                            </div>
                        )}
                    </div>

                    <span className="text-blue-400 font-semibold pointer-events-none truncate px-2">
                        {definition?.name || node.component_connected || "Connect a component"}
                    </span>

                    <div className="flex opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                            type="button" 
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => { e.stopPropagation(); setShowSettings(!showSettings); }}
                            className={`p-1 hover:bg-gray-700 rounded cursor-pointer flex items-center justify-center mr-1 ${showSettings ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'}`} 
                            title="Node Settings">
                            <IoSettingsOutline className="w-4 h-4" />
                        </button>
                        <button 
                            type="button" 
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => { e.stopPropagation(); deleteNode(node.instanceId); }}
                            className="p-1 hover:bg-red-900/50 text-gray-400 hover:text-red-400 rounded cursor-pointer flex items-center justify-center" 
                            title="Delete Node">
                            <MdDelete className="w-4 h-4" />
                        </button>
                    </div>

                </div>

                <div className="flex-1 relative overflow-hidden">
                    <div className="absolute inset-0">
                        {showSettings && definition?.settingsPanel && (
                            <div className="absolute inset-0 z-20 bg-gray-900/95 overflow-y-auto p-4 backdrop-blur-sm text-left">
                                <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-2">
                                    <h3 className="font-semibold text-gray-200">Settings</h3>
                                    <button 
                                        onClick={() => setShowSettings(false)} 
                                        className="text-xs text-gray-400 hover:text-white px-2 py-1 bg-gray-800 rounded">
                                        Close
                                    </button>
                                </div>
                                {React.createElement(definition.settingsPanel, {
                                    settings: settings as any,
                                    onChange: (newSettings: any) => updateSettings(node.instanceId, newSettings)
                                })}
                            </div>
                        )}
                        {definition ? (
                            React.createElement(definition.component, { 
                                settings: settings,
                                instanceId: node.instanceId,
                            })
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full w-full text-sm text-gray-400 overflow-y-auto p-4">
                                <div className="mb-2 text-gray-300 font-semibold">Select a component:</div>
                                <div className="w-full max-w-sm">
                                    <FlexbitList onSelect={(componentName) => changeComponent(node.instanceId, componentName)} />
                                </div>
                            </div>
                        )}
                    </div>
                </div>

            </div>

        </div>
    );
});

export default LeafNode;
