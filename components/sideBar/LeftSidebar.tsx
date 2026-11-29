import Link from "next/link"
import Bell from "../svg/Bell"
import Home from "../svg/Home"
import Moderator from "../svg/Moderator"
import Profile from "../svg/Profile"
import Search from "../svg/Search"
import Setting from "../svg/Setting"

interface LeftSideBar {
    id : number
    name : string
    href : string
    icon :  React.ReactNode
}

const leftSidebar: LeftSideBar[] = [
    {
        id : 1,
        name : "Home",
        href : "/home",
        icon : <Home />
    },{
        id: 2,
        name : "Explore",
        href :"/explore",
        icon : <Search />
    },{
        id: 3,
        name : "Notifications",
        href : "/notifications",
        icon : <Bell />
    },{
        id : 4,
        name : "Profile",
        href : "/profile",
        icon : <Profile />
    },{
        id: 5,
        name : "Setting",
        href : "/setting",
        icon : <Setting />
    },
    {
        id: 6,
        name : "Moderation",
        href : "/moderation",
        icon : <Moderator />
    }
]

export default function LeftSidebar(){
    return <div>
        <div>
            {leftSidebar.map(item => (
                <Link
                className="flex items-center gap-3.5 h-11 px-3.5 rounded-[6px] text-gray-4 text-[0.95rem] font-sans hover:bg-[#f5f5f5] hover:text-foreground"
                key={item.id}
                href={item.href}>
                {item.icon}
                <span>
                    {item.name}
                </span>
                </Link>
            ))}
        </div>
    </div>
}