import placeholder from "../animations/placeholder.json";
import Lottie from "./Lottie";

/** The image of a post, or the animated placeholder when it has none. */
function PostImage({ url, alt = "" }: { url: string | null; alt?: string }) {
  return url ? <img src={url} alt={alt} loading="lazy" /> : <Lottie className="lt" animation={placeholder} fit="xMidYMid slice" />;
}

export default PostImage;
