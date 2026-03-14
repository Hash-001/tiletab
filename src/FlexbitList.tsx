import { FLEXBIT_REGISTRY, getAvailableFlexbits } from './stores/flexbitRegistry';

interface FlexbitListProps {
  onSelect?: (componentName: string) => void;
}

function FlexbitList({ onSelect }: FlexbitListProps) {
    const components = getAvailableFlexbits();

    return (
        <ul className="list-none p-0 my-4">
            {components.map((componentKey) => {
                const definition = FLEXBIT_REGISTRY[componentKey];
                return (
                    <li 
                        key={componentKey}
                        onClick={() => onSelect?.(componentKey)}
                        className="py-2 px-4 border-b border-gray-700 text-gray-300 cursor-pointer hover:bg-gray-800 hover:text-white transition-colors duration-200 last:border-b-0"
                    >
                        {definition.name || componentKey}
                    </li>
                );
            })}
        </ul>
    );
}

export default FlexbitList;