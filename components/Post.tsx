import Comment from "./svg/Comment";
import Hand from "./svg/Hand";
import Heart from "./svg/Heart";


export default function Post(){
    return <div className="border-b border-border p-[1rem]">
        <div className="text-foreground text-[14.4px] font-sans ">
            Anonymous
        </div>
        <div className="font-mono text-[11.84px] flex gap-3">
            <div>
             12m ago       
            </div>
            <div>
                lonely
            </div>
        </div>
        <div className="text-[22.4px] font-serif hover:underline hover:decoration-gray-3 hover:underline-offset-3 my-[1rem]">
            I moved to a new city eight months ago and I still eat dinner standing at the kitchen counter, because sitting at the table feels like admitting nobody is coming.
        </div>
        <div className="font-sans text-[12px] flex gap-5">
        <button className="flex cursor-pointer gap-2 items-center h-[34px] px-3 rounded-full  hover:bg-surface hover:text-foreground text-gray-4">
                <Heart />
                <div>
                 i feel this 124
                </div>
            </button>
            <button className="flex cursor-pointer gap-2 items-center h-[34px] px-3 rounded-full  hover:bg-surface hover:text-foreground text-gray-4">
                <Hand />
                <div>
                warmth 10
                </div>
            </button>
            <button className="flex cursor-pointer gap-2 items-center h-[34px] px-3 rounded-full  hover:bg-surface hover:text-foreground text-gray-4">
                <Comment />
                <div>
                    23
                </div>
            </button>
        </div>
    </div>
}