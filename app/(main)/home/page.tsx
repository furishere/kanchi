import Heading from "@/components/Heading";
import Post from "@/components/Post";

export default function Home(){
    return <div>
        <Heading text="Home"/>
        <div className="w-full">
            <button>
                <span> What are you Carrying tonight? </span>
                <span>write</span>
            </button>
        </div>
        <Post />
        <Post />
        <Post />
        <Post />
        <Post />
        <Post />
        <Post />
    </div>
}