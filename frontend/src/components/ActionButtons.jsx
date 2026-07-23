import toast from "react-hot-toast";
import nodeApi from "../api/nodeApi";


function ActionButtons({
    activeRepo,
    setMessages,
    setRepositories,
    setActiveRepo
}) {

    const deleteRepo = async () => {
         console.log("Delete button clicked");
           console.log(activeRepo);


        if (!activeRepo) return;

        const confirmDelete = window.confirm(
            `Delete "${activeRepo.name}" permanently?`
        );

        if (!confirmDelete) return;

        try {

            await nodeApi.delete(
                `api/repos/${activeRepo._id}`,
                {
                    withCredentials: true,
                }
            );

            setMessages([]);
            setActiveRepo(null);

            setRepositories(prev =>
                prev.filter(r => r._id !== activeRepo._id)
            );

            toast.success("Repository deleted successfully.");

        } catch (err) {

            console.error(err);

            toast.error("Failed to delete repository.");

        }

    };

    return (

        <div className="flex gap-3">

            <button
                onClick={deleteRepo}
                className="
                    bg-red-600
                    hover:bg-red-700
                    text-white
                    px-4
                    py-2
                    rounded-lg
                    font-medium
                "
            >
                Delete Repository
            </button>

        </div>

    );
}

export default ActionButtons;