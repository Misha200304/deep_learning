from fastapi.staticfiles import StaticFiles
from fastapi import FastAPI
from torchvision import datasets, transforms
import random

transform = transforms.ToTensor()

test_dataset = datasets.MNIST(
	root="./data",
	train=False,
	download=True,
	transform=transform,
)

train_dataset = datasets.MNIST(
	root="./data",
	train=True,
	download=True,
	transform=transform,
)

app = FastAPI()

@app.get("/image")
def get_image():
    idx = random.randrange(len(train_dataset))
    image_as_list = train_dataset.data[idx].tolist()
    return {"image": image_as_list}

app.mount("/", StaticFiles(directory="static", html=True), name="static")