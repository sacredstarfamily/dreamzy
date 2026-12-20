import {useState, useEffect} from 'react';
import { DreamType, UserType } from '../types';
import Card from 'react-bootstrap/Card';
import { Link } from 'react-router-dom';
import Button from 'react-bootstrap/Button';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import thumbsup from '../assets/thumbs-up.png';
import aOk from '../assets/OK.png';
import {likeDream} from '../lib/apiWrapper';
type DreamCardProps = {
    dream: DreamType
    currentUser: UserType|null
}

export default function DreamCard({ dream, currentUser }: DreamCardProps) {
    const interpretable = Boolean(currentUser && dream.isPublic === 'PUBLIC');
    const [likes, setLikes] = useState(dream.likes ?? 0);
    useEffect(() => setLikes(dream.likes ?? 0), [dream.id, dream.likes]);
    async function likeUDream(){
        const token = localStorage.getItem('token');
        if(token){
            const response = await likeDream(token, dream.id);
            if (response.data && localStorage.getItem('token') === token) {
                setLikes(response.data.likes ?? 0);
            }
        }
    }
    return (
        <>
        <Card className='my-3 bg-custom' text='black'>
            <Card.Header className="text-center">Posted on:{ dream.dream_date }</Card.Header>
            <Card.Body>
                <Card.Title className="text-center">slept from:{ dream.sleepStart } - {dream.sleepEnd}</Card.Title>
                <label htmlFor="dream" className="text-center">The Dream:</label>
                <Card.Text id ="dream" className="border-bottom p-2">{ dream.dream }</Card.Text>
                <Card.Text className="text-center">This dream is { dream.isPublic }</Card.Text>
                <Card.Text className="text-center">Keywords: { dream.keywords }</Card.Text>
               <Row className="mx-5 justify-content-center align-items-center align-self-center">
                <Col className="justify-content-center align-items-center align-self-center" >
                {dream.author.id === currentUser?.id && <Link to={`/dreams/${dream.id}`}><Button variant='primary'>Edit Dream</Button></Link>}
                </Col>
                <Col className="justify-content-center align-items-center align-self-center">
                {interpretable && <Link to={`/interpret/${dream.id}`}><Button variant='success'>Interpret Dream</Button></Link>}
                </Col>
                </Row>
               
                <Card.Subtitle className="text-center mt-2">Created By: { dream.author.username }</Card.Subtitle>
        <div className="buttonContainer">
       
        <button onClick={likeUDream} className="likeBtn" disabled={!currentUser || dream.isPublic !== 'PUBLIC'}>
        <img src={thumbsup} alt="thumbs up" className="likebtn" />
        <p className="liketext">{ likes } Likes</p>
        </button>
        
        
           <button onClick={()=>{alert("hhello")}} className="yup">
            <img src={aOk} alt="add interpretation" className="aokBtn"/>
            <p className="addInterpretationText">Interpretations</p>
            </button>
        
        </div>
            </Card.Body>
            
        </Card>
       
        </>
    )
}